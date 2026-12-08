<!-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->
# API smoke evidence

|Test|Actual|Expected|Status|
|---|---|---|---|
|Unauthenticated private products|401|401|PASS|
|owner@nandi.demo login|200|200|PASS|
|owner@nandi.demo session|owner@nandi.demo|owner@nandi.demo|PASS|
|editor@nandi.demo login|200|200|PASS|
|editor@nandi.demo session|editor@nandi.demo|editor@nandi.demo|PASS|
|compliance@nandi.demo login|200|200|PASS|
|compliance@nandi.demo session|compliance@nandi.demo|compliance@nandi.demo|PASS|
|viewer@nandi.demo login|200|200|PASS|
|viewer@nandi.demo session|viewer@nandi.demo|viewer@nandi.demo|PASS|
|owner@hampi.demo login|200|200|PASS|
|owner@hampi.demo session|owner@hampi.demo|owner@hampi.demo|PASS|
|admin@sajja.demo login|200|200|PASS|
|admin@sajja.demo session|admin@sajja.demo|admin@sajja.demo|PASS|
|Agency sees 2 stores|2|2|PASS|
|Store owner sees 1 store|1|1|PASS|
|Cross-tenant store query|404|404|PASS|
|Products available|true|true|PASS|
|Cross-tenant product detail|404|404|PASS|
|Viewer cannot edit|403|403|PASS|
|Editor cannot approve price|403|403|PASS|
|Editor cannot accept declarations|403|403|PASS|
|Bulk rejects unapproved field|400|400|PASS|
|Bulk refuses cross-tenant IDs|404|404|PASS|
|Bulk saves|200|200|PASS|
|Bulk persists through API reread|audit-fixture|audit-fixture|PASS|
|Bulk undo|200|200|PASS|
|Undo restores original|pure cotton|pure cotton|PASS|
|Empty human declaration rejected|400|400|PASS|
