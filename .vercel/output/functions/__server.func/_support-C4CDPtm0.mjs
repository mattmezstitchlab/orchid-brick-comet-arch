import { t as Studio } from "./_ssr/studio-CawEGUEK.mjs";
import { i as Route$2 } from "./_ssr/router-BPNBSnp-.mjs";
import { S as require_jsx_runtime } from "./_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/_support-C4CDPtm0.js
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = function Page() {
	const { support } = Route$2.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Studio, { initial: support });
};
export { SplitComponent as component };
