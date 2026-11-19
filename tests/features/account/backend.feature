# The switch of the server of the account, docs/spec/18-account-sync.md (ACC-16, ACC-17), as
# src/config.js, src/session.js, src/bodega-api.js and src/syncer.js give it. A device moves from
# the fake PocketBase server to a fake Bodega API (tests/fakes.js), whose data a migration copied.

Feature: The server of the account

  Rule: backend.json names the server

    @ACC-16
    Scenario Outline: A file backend.json with <content> selects <backend>
      Then a file backend.json with <content> selects the backend <backend>

      Examples:
        | content    | backend    |
        | bodega     | bodega     |
        | pocketbase | pocketbase |
        | other      | pocketbase |
        | not-json   | pocketbase |
        | absent     | pocketbase |

    @ACC-16
    Scenario: The file of the repository keeps PocketBase
      Then the file backend.json of the repository selects the backend pocketbase

    @ACC-16 @ACC-12
    Scenario Outline: The Bodega API served from <host> is <url>
      Then the Bodega API URL for the host "<host>" is "<url>"

      Examples:
        | host                            | url                                     |
        | localhost                       | http://localhost:8080                   |
        | bodega.polarisworks.duckdns.org | https://bodega.polarisworks.duckdns.org |
        | bodega.artisandevs.duckdns.org  | https://bodega.artisandevs.duckdns.org  |

  Rule: The switch keeps the device

    @ACC-16
    Scenario: A PocketBase session after the switch opens Iniciar sesión and keeps the list and the queue
      Given a device "phone" signed in as "ana"
      And "phone" adds "Leche" and syncs
      And "phone" adds "Pan"
      And the data of the server moves to Bodega
      When "phone" starts again on Bodega
      Then a start of "phone" opens relogin
      And "phone" made no request
      And "phone" sees the items "Leche, Pan"
      And the queue of "phone" holds the changes "upsert item Pan"

    @ACC-16 @ACC-8
    Scenario: A login of the same user on Bodega sends the queue of before the switch
      Given a device "phone" signed in as "ana"
      And "phone" adds "Leche" and syncs
      And "phone" adds "Pan"
      And the data of the server moves to Bodega
      And "phone" starts again on Bodega
      When "phone" logs in to Bodega as "ana"
      Then the login of "phone" gives synced
      And the queue of "phone" holds 0 changes
      And Bodega holds the items "Leche, Pan" of "ana"
      And "phone" sees the items "Leche, Pan"

  Rule: The Bodega client

    @ACC-17
    Scenario: The PocketBase cursor becomes revision 0
      Given a device "phone" signed in as "ana"
      And "phone" adds "Leche" and syncs
      And the data of the server moves to Bodega
      And "phone" starts again on Bodega
      When "phone" logs in to Bodega as "ana"
      Then the first pull of "phone" asked for the records after revision 0
      And the cursor of "phone" is the last revision of "ana" on Bodega

    @ACC-17
    Scenario: A push whose answer was lost goes again with its changeId and writes nothing twice
      Given a device "phone" on Bodega signed in as "ana"
      And "phone" adds "Leche"
      And the answer of the next push of "phone" is lost
      When "phone" syncs
      Then the queue of "phone" holds the changes "upsert item Leche, upsert settings"
      When "phone" syncs
      Then the queue of "phone" holds 0 changes
      And Bodega answered the pushes of the item "Leche" of "ana" with "applied, duplicate"

    @ACC-17 @ACC-7
    Scenario: A refresh sends the refresh token and stores the new pair
      Given a device "phone" on Bodega signed in as "ana"
      When the token of "phone" expires
      And "phone" syncs
      Then "phone" sent its refresh token and saved the new pair
