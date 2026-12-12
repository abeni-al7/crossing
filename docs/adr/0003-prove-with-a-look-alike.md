# 3. Prove a loose origin pattern with a look-alike domain

"Your regex is not anchored" is advice people skip, because the pattern looks right and every real request works. Crossing instead tests a handful of origins that someone else could register against the pattern: the site name with a prefix (`evil-example.com`), the full host under another domain (`app.example.com.evil.net`), a host with a dot replaced by a letter, and the plain http version. The first one the pattern accepts is shown in the finding, and a request from it can be added to see it get through.

The candidates are built from the origins of the listed requests that the pattern matches, plus a guess taken from the pattern text itself. This finds the common mistakes; it is not a proof that a pattern with no finding is safe.
