const tests = "[.](test|spec)[.]ts$";
const modules = "^src/modules/";
const publicEntry = "^src/modules/[^/]+/index[.]ts$";

export default {
  forbidden: [
    {
      name: "no-circular-dependencies",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    {
      name: "no-unresolved-imports",
      severity: "error",
      from: {},
      to: { couldNotResolve: true },
    },
    {
      name: "production-cannot-import-tests",
      severity: "error",
      from: { pathNot: tests },
      to: { path: tests },
    },
    {
      name: "use-module-entry-points",
      severity: "error",
      from: { pathNot: modules },
      to: { path: modules, pathNot: publicEntry },
    },
    {
      name: "use-other-modules-through-their-entry-points",
      severity: "error",
      from: { path: "^src/modules/([^/]+)/" },
      to: { path: modules, pathNot: ["^src/modules/$1/", publicEntry] },
    },
    {
      name: "keep-domain-independent",
      severity: "error",
      from: { path: "^src/modules/([^/]+)/domain/", pathNot: tests },
      to: { pathNot: "^src/modules/$1/domain/" },
    },
    {
      name: "application-depends-only-on-own-logic-and-validation",
      severity: "error",
      from: { path: "^src/modules/([^/]+)/application/", pathNot: tests },
      to: {
        pathNot: [
          "^src/modules/$1/(application|domain)/",
          "(^|/)node_modules/zod/",
        ],
      },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true,
  },
};
