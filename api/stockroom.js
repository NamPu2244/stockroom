import { createHandler } from "../server/handler.js";
import { productionStore } from "../server/database.js";

export default { fetch: createHandler(productionStore) };
