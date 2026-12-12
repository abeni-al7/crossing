# 2. Two ways to describe the server

Most teams configure CORS through middleware options: a list of origins, credentials on or off, methods, headers. Writing those as rules lets Crossing answer every request differently, the way the middleware would, including echoing the origin and refusing unknown ones. It also lets the findings point at the exact line that causes a problem.

Rules cannot cover a server whose code is not available, or a proxy or CDN that adds and removes headers on the way. For that, the setup can carry the two responses as `curl -i` prints them. Crossing then uses those responses for every request, and only the findings that can be read from headers apply.
