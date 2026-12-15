import test from "node:test";
import assert from "node:assert/strict";
import { makeStore } from "../worker/store.mjs";
import { localStore } from "./local-store.mjs";

test("checkout, reviewer update, retry protection and private history", async () => {
  const api = makeStore(["a","b"].map(id => ({id,name:id,price:3,variants:[]})));
  const env = {DB:localStore(":memory:"), RW_REVIEWER_ID:"reviewer"};
  const call = (path, identity, method="GET", data) => api(new Request("https://example.test/api/"+path,{
    method,headers:{"oai-authenticated-user-id":identity,"content-type":"application/json"},
    body:data && JSON.stringify(data)
  }),env);
  const checkout = await call("orders","customer","POST",{email:"buyer@example.test", requestId:crypto.randomUUID(),items:["a","b"].map(productId=>({productId,quantity:2}))});
  assert.equal(checkout.status,201);
  const {order} = await checkout.json();
  assert.equal((await call("admin/orders","customer")).status,403);
  const list = await (await call("admin/orders","reviewer")).json();
  assert.equal(list.orders[0].total,12);
  const edit = {id:order.id,previousStatus:"received",status:"reviewed",revision:0,assignee:"Staff",note:"Internal only"};
  assert.equal((await call("admin/orders","reviewer","PATCH",edit)).status,200);
  assert.equal((await call("admin/orders","reviewer","PATCH",edit)).status,409);
  const history = await (await call("admin/orders?id="+order.id,"reviewer")).json();
  assert.equal(history.events[0].note,edit.note);
  const tracking = await (await call("requests","customer")).json();
  assert.equal(tracking.orders[0].status,"reviewed");
  assert.equal(JSON.stringify(tracking).includes(edit.note),false);
});
