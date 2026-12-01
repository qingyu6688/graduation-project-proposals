import { describe, expect, it } from 'vitest';
import { createFavoriteRemoval, planComparisonBatch, restoreFavoriteRemoval, selectedFavorites, selectFavoritePage } from '../src/utils/favoriteBatch';

describe('收藏批量操作', () => {
  it('只保留当前搜索范围内仍存在的有效收藏，批量选择不受四题对比上限影响', () => {
    expect(selectedFavorites([1, 2, 2, 3, 4, 5, 6, 101], [1, 3, 4, 5, 6])).toEqual([1, 3, 4, 5, 6]);
    expect(selectedFavorites([1, 2], [])).toEqual([]);
  });

  it('全选本页保留其他页的勾选，取消全选仅影响本页且不重复编号', () => {
    const ids = [1, 2, 13];
    const selected = selectFavoritePage(ids, [1, 2, 3, 4], true);
    expect(selected).toEqual([1, 2, 13, 3, 4]);
    expect(selectFavoritePage(selected, [1, 2, 3, 4], false)).toEqual([13]);
    expect(selectFavoritePage(selected, [], false)).toEqual(selected);
    expect(ids).toEqual([1, 2, 13]);
  });

  it('批量取消只记录实际移除的收藏，并保留原顺序供撤销使用', () => {
    const favorites = [4, 1, 3, 2];
    const removal = createFavoriteRemoval(favorites, [1, 1, 2, 37, 999]);
    expect(removal).toEqual({ previous: [4, 1, 3, 2], removed: [1, 2] });
    expect(favorites.filter((id) => !removal.removed.includes(id))).toEqual([4, 3]);
    expect(createFavoriteRemoval(favorites, []).removed).toEqual([]);
    expect(favorites).toEqual([4, 1, 3, 2]);
  });

  it('撤销恢复本批收藏及原顺序，不恢复随后单独取消的项目，也不丢失新收藏', () => {
    const removal = createFavoriteRemoval([1, 2, 3, 4, 5], [2, 4]);
    expect(restoreFavoriteRemoval([1, 5, 37], removal)).toEqual([1, 2, 4, 5, 37]);
    expect(removal.removed).toEqual([2, 4]);
  });

  it('原有清空与撤销仍恢复全部收藏，期间新收藏保持在末尾且不重复', () => {
    const favorites = [41, 1, 81];
    const removal = createFavoriteRemoval(favorites, favorites);
    expect(restoreFavoriteRemoval([], removal)).toEqual(favorites);
    expect(restoreFavoriteRemoval([81, 100], removal)).toEqual([41, 1, 81, 100]);
  });

  it('整批加入先去重，已有对比的顺序保留，新项目按勾选顺序追加', () => {
    expect(planComparisonBatch([41, 1], [1, 2, 2, 37])).toEqual({ ids: [41, 1, 2, 37], newIds: [2, 37], overflow: 0 });
    expect(planComparisonBatch([], [4, 3, 2, 1])).toEqual({ ids: [4, 3, 2, 1], newIds: [4, 3, 2, 1], overflow: 0 });
  });

  it('超过剩余名额时整批不写入，不自动截取或替换原有对比项目', () => {
    const current = [1, 2];
    expect(planComparisonBatch(current, [2, 3, 4, 5])).toEqual({ ids: [1, 2], newIds: [3, 4, 5], overflow: 1 });
    expect(planComparisonBatch([], [1, 2, 3, 4, 5])).toEqual({ ids: [], newIds: [1, 2, 3, 4, 5], overflow: 1 });
    expect(planComparisonBatch([1, 2, 3, 4], [5]).ids).toEqual([1, 2, 3, 4]);
    expect(current).toEqual([1, 2]);
  });

  it('没有新增项或存在非法编号时不会改变有效的对比列表', () => {
    expect(planComparisonBatch([2, 1], [1, 2, 2])).toEqual({ ids: [2, 1], newIds: [], overflow: 0 });
    expect(planComparisonBatch([1], [NaN, Infinity, 0, 101])).toEqual({ ids: [1], newIds: [], overflow: 0 });
    expect(planComparisonBatch([1, 2], []).ids).toEqual([1, 2]);
  });
});
