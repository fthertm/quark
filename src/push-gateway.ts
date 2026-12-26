import {
    handlePushGateway,
    type PushGatewayEnv,
} from "./lib/utils/pushGateway";

export default {
    async fetch(request: Request, env: PushGatewayEnv): Promise<Response> {
        return handlePushGateway(request, env);
    },
};
