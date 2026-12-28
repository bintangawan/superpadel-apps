// Some browser extensions mark server-rendered divs before React hydrates.
// Only reconcile the observed marker in development. Keep React diagnostics
// intact for every other attribute and leave production DOM untouched.
if (process.env.NODE_ENV === "development") {
	for (const element of document.querySelectorAll(
		'div[bis_skin_checked="1"]',
	)) {
		element.removeAttribute("bis_skin_checked");
	}
}
