import { Buildings, ChartBar, SquaresFour, Wrench, ChatCircleDots, Stack, Cube, PlugsConnected, Cloud } from '@phosphor-icons/react';
import type { JSX } from 'react';

const icons = { management: Buildings, analysis: ChartBar, platform: SquaresFour, tool: Wrench,
  assistant: ChatCircleDots, application: Stack, simulation: Cube, gateway: PlugsConnected, service: Cloud };

export function ProjectIcon({ type, size = 24 }: { type: string; size?: number }): JSX.Element {
  const Icon = icons[type as keyof typeof icons] ?? Stack;
  return <Icon size={size} weight="duotone" aria-hidden="true" />;
}
