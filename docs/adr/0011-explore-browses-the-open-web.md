# Explore browses the open web

Explore started as a YouTube-only browser: the view loaded YouTube and Google's
sign-in pages, a link anywhere else opened in the system browser, and only
YouTube downloads could use the Explore session. That made Explore useless for
the other sites yt-dlp supports, where signing in matters just as much
(members-only posts, age gates, private uploads). Explore now loads any web
page, in the view, whether clicked, typed or redirected to. Non-web schemes are
still blocked and never handed to another program, a popup still needs the
user's click, and Google's sign-in and consent pages are still reached by
clicking a site's own Sign in, never typed.

The hard part is which cookies a download from another site gets. Originally
Creelbox exported the whole Explore session minus Google/YouTube account
cookies. Following the Phase 4 security review (`IMP-031`, `M-037` / `M-041`),
that rule was narrowed to match Android's `SiteCookies.kt`: a download on
another site receives only the cookies belonging to that site's host, its bare
domain (without `www.`/`m.`/`mobile.`), and its known sister domains
(`twitter.com`/`x.com`, `instagram.com`/`instagr.am`,
`facebook.com`/`fb.com`/`fb.watch`, `reddit.com`/`redd.it`,
`bilibili.com`/`b23.tv`). Google and YouTube account cookies remain excluded
from non-YouTube jars, and YouTube keeps its youtube.com-only jar.

Escalation stays as ADR 0008 decided: anonymous first, the Explore session only
after a failure an account can fix, except where a site's sign-in policy is
"first" (ADR 0022), which starts signed in when that site's own sign-in cookie is
present. For another site there is no sign-in rule
to check, so the session counts as signed in there when it holds any cookie
that site would be sent, and a sign-in check by loading the site answers
"cannot tell".

A run on another site also sends Explore's user agent with the jar. Sites
behind Cloudflare tie its clearance cookie to the browser that passed the
check, so the same cookies under yt-dlp's own user agent are challenged again
(a 403). YouTube runs keep yt-dlp's own client headers.

## Consequences

A download from a Google property other than YouTube (Drive, Photos) never gets
the Google account, so account-gated media there is out of reach. Adding it
would mean a site with its own Explore capability, not a wider web jar.

Because any cookie counts as signed in on another site, a tracking or consent
cookie can trigger one signed-in retry that does not help. It costs one extra
run on a download that had already failed.

The signed-in badge, the "Sign in with Explore" guidance and its automatic
retry still follow YouTube's sign-in only. ADR 0022 adds per-site sign-ins for
the sites that start signed in.

A page in the view can phish like any web page, and it shares the partition
with the Google sign-in. Cookies stay domain-scoped, so another site cannot
read Google's; the partition's permission lockdown, the bland user agent and
the popup rule are unchanged.
