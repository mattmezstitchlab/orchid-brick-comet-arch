import { n as InstrumentView } from "./_ssr/atelier-ihYV-jtt.mjs";
import { n as Route } from "./_ssr/router-BPNBSnp-.mjs";
import { S as require_jsx_runtime } from "./_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/_id-ZsuNyegn.js
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = function Page() {
	const { kind, id } = Route.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InstrumentView, {
		kind,
		focus: id
	});
};
export { SplitComponent as component };
