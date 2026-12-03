import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const requests = sqliteTable(
  "store_requests",
  {
    id: text("id").primaryKey(),
    owner: text("owner").notNull(),
    requestKey: text("request_key").notNull(),
    kind: text("kind", { enum: ["order", "enquiry"] }).notNull(),
    status: text("status", {
      enum: ["received", "reviewed", "closed"],
    }).notNull(),
    createdAt: integer("created_at").notNull(),
    payload: text("payload").notNull(),
    fingerprint: text("fingerprint").notNull(),
  },
  (table) => [
    uniqueIndex("store_request_retry").on(
      table.owner,
      table.kind,
      table.requestKey,
    ),
    index("store_request_history").on(table.owner, table.createdAt),
  ],
);

export const supportChats = sqliteTable("support_chats", {
 id:text("id").primaryKey(), owner:text("owner").notNull(), originKey:text("origin_key").notNull(),
 email:text("email").notNull(), name:text("name").notNull(), phone:text("phone").notNull(),
 status:text("status").notNull(), messages:text("messages").notNull(), revision:integer("revision").notNull().default(0),
 delivery:text("delivery").notNull().default("pending"), created:integer("created").notNull()
}, t=>[index("chat_owner").on(t.owner,t.created),index("chat_queue").on(t.status,t.created),index("chat_email").on(t.email,t.created),index("chat_origin").on(t.originKey,t.created)]);
