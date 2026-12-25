---
title: "SDKs"
---

The SDKs are clients of the [external API](/docs/guide/api) for your own code, each generated from
its OpenAPI document, so their names and types follow the [API reference](/docs/api/). They are not
published to package registries yet: each page says how to take the SDK from its repository.

| SDK                                     | For                                                      |
| --------------------------------------- | -------------------------------------------------------- |
| [Browser](/docs/sdk/analytics/)         | The tracker as a module, `@sphericon/analytics`          |
| [Node](/docs/sdk/node/)                 | Your server in TypeScript or JavaScript, `@sphericon/node` |
| [Go](/docs/sdk/go/)                     | Go 1.27.5 or later                                       |
| [Java](/docs/sdk/java/)                 | Java 17 or later                                         |
| [C#](/docs/sdk/csharp/)                 | .NET Standard 2.1                                        |
| [Python](/docs/sdk/python/)             | Python 3.10 or later, asynchronous                       |
| [PHP](/docs/sdk/php/)                   | PHP 8.2 or later                                         |
| [Ruby](/docs/sdk/ruby/)                 | Ruby 3.3 or later                                        |

The browser and Node SDKs have a reference of every function and type, generated from their doc
comments: the [browser SDK reference](/docs/sdk/analytics/) and the
[Node SDK reference](/docs/sdk/node/reference/). The Go module's is on
[pkg.go.dev](https://pkg.go.dev/github.com/getsphericon/sphericon-sdk-go/generated).

Every server SDK needs a workspace API token from **Settings → API access**; keep it on the server.
It calls `https://api.sphericon.app` unless you give it the API URL of an instance you host
yourself. Every request carries
`Sphericon-Version`, the API version the SDK was generated against, so an instance that upgrades
does not change what your code is answered ([Versions](/docs/guide/api#versions)).

To send events from a site without code, use the [site tracker](/docs/guide/tracking) instead.
