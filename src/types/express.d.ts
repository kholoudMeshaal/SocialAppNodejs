import type { UserDoc } from "../DB/models/user.model.js";
import type { TokenPayload } from "../common/utils/token.util.js";

declare global {
  namespace Express {
    interface Request {
      user?: UserDoc;
      decoded?: TokenPayload;
    }
  }
}

export {};