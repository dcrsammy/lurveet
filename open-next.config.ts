import { defineCloudflareConfig } from '@opennextjs/cloudflare'
// Called directly so that "npm run build" can run OpenNext without looping
export default { ...defineCloudflareConfig(), buildCommand: 'npx next build' }
