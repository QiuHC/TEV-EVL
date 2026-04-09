export const maturityLevels = [
  {
    rank: 1,
    label: 'AI观察者',
    summary: '看得懂概念，但还没有形成稳定使用习惯。',
  },
  {
    rank: 2,
    label: 'AI尝试者',
    summary: '愿意试用 AI，但方法和边界还比较粗糙。',
  },
  {
    rank: 3,
    label: 'AI使用者',
    summary: '能在日常任务里稳定使用 AI，并做基础复核。',
  },
  {
    rank: 4,
    label: 'AI协作者',
    summary: '会把 AI 组织成可复用的方案或流程。',
  },
  {
    rank: 5,
    label: 'AI原住民',
    summary: '能推动团队形成稳定、可复制的 AI 使用流程。',
  },
] as const;

export type MaturityLevel = (typeof maturityLevels)[number];
export type MaturityLevelLabel = MaturityLevel['label'];

export function getMaturityLevelLabels() {
  return maturityLevels.map((level) => level.label) as readonly MaturityLevelLabel[];
}

export const maturityLevelLabels = getMaturityLevelLabels();

export const maturityLevelByLabel = new Map(
  maturityLevels.map((level) => [level.label, level] as const),
);
