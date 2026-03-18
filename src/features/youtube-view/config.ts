import { defineFlowConfig } from '@hira-core/sdk'

export const config = defineFlowConfig({
  globalInput: [
    { key: 'youtubeUrl', label: 'YouTube Base URL', type: 'text', required: true, defaultValue: 'https://www.youtube.com' },
    { key: 'minViewDuration', label: 'Minimum View Duration (seconds)', type: 'number', defaultValue: 30 },
    { key: 'maxViewDuration', label: 'Maximum View Duration (seconds)', type: 'number', defaultValue: 60 },
  ],
  profileInput: [
    { key: 'profileName', label: 'Profile Name (from Excel)', type: 'text', required: true }, // Mapped from Excel column 'A'
  ],
  output: [
    { index: 0, key: 'status', label: 'Status' },
    { index: 1, key: 'videoTitle', label: 'Video Title' },
    { index: 2, key: 'videoUrl', label: 'Video URL' },
  ],
})

export type Config = typeof config
