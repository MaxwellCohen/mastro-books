import { fetch } from "../../app.ts";

export default (req: Request) => fetch(req);

export const config = { path: "/*", preferStatic: true };
