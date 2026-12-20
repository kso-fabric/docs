# Period and ruler management

Create a period without a dummy first ruler or coin. Create an issuer independently, within an existing period. The frontend may collect a new coin in the same workflow but issues separate operations; do not hide partial success.

Update a ruler's historical defaults on the ruler itself. Coin overrides are not overwritten. Update period metadata without changing existing coin material or mint. Moving a coin to another period requires selecting a ruler in that target period and updating both IDs atomically.

Delete is restricted: reject a ruler with referencing coins; reject a period with rulers or coins. A ruler with existing coins cannot change its period. Return 409 and a meaningful error code; the collector can reassign/delete children explicitly.
