export type MetricKey = 'teamDeployments' | 'corpsMembers' | 'memberWeeks'

export interface MetricInfo {
  key: MetricKey
  label: string
  definition: string
}

export const METRICS: Record<MetricKey, MetricInfo> = {
  teamDeployments: {
    key: 'teamDeployments',
    label: 'Team deployments',
    definition: 'One team assigned to one project in one year. Not the number of projects.',
  },
  corpsMembers: {
    key: 'corpsMembers',
    label: 'Corps members deployed',
    definition:
      'Sum of team sizes. A member on several teams is counted each time; not unique people.',
  },
  memberWeeks: {
    key: 'memberWeeks',
    label: 'Member-weeks',
    definition:
      'Members × duration in weeks. An estimate; blank when the end date or member count is missing.',
  },
}

export const METRIC_ORDER: MetricKey[] = ['corpsMembers', 'teamDeployments', 'memberWeeks']
