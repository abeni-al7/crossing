# 1. Simulate the browser instead of sending requests

A tool could send the preflight and the request to the real server and report what came back. That gives the real answer, but it needs a server to send from (browsers will not let a page send arbitrary preflights), it would point at internal APIs that are not reachable from the internet, and it would make Crossing a way to probe other people's servers.

Crossing runs the browser's checks against a description of the server instead. The description can be the rules from the middleware's configuration, or the responses pasted from `curl -i`, which is the real answer captured by the user from wherever they can reach the server. The checks themselves are the same either way.
