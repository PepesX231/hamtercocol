// In-page links scroll by themselves instead of using a #hash: the original page's router (LegacyRuntime) treats hashes such as
// #courses as its own pages.
export const goTo = (id: string, smooth = true) => document.getElementById(id)?.scrollIntoView({ behavior: smooth ? "smooth" : "instant", block: "start" });
