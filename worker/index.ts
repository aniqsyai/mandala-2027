import { handleFetch } from './handler';
import type { WorkerEnv } from './insightsRepo';

const worker = {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    return handleFetch(request, env);
  },
};

export default worker;
