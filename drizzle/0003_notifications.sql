CREATE TABLE mail_jobs (
  ref TEXT NOT NULL,
  event TEXT NOT NULL,
  recipient TEXT NOT NULL,
  created INTEGER NOT NULL,
  submitted TEXT,
  PRIMARY KEY(ref,event,recipient)
);
CREATE INDEX mail_pending ON mail_jobs(submitted,created);
CREATE TRIGGER request_mail AFTER INSERT ON store_requests BEGIN
  INSERT INTO mail_jobs VALUES(NEW.id,NEW.kind,'team',NEW.created_at,NULL),
    (NEW.id,NEW.kind,'customer',NEW.created_at,NULL);
END;
CREATE TRIGGER chat_mail AFTER INSERT ON support_chats BEGIN
  INSERT INTO mail_jobs VALUES(NEW.id,'chat','team',NEW.created,NULL),
    (NEW.id,'chat','customer',NEW.created,NULL);
END;
CREATE TRIGGER transcript_mail AFTER UPDATE OF status ON support_chats
WHEN NEW.status='closed' AND OLD.status!='closed' BEGIN
  INSERT INTO mail_jobs VALUES(NEW.id,'transcript','team',unixepoch()*1000,NULL),
    (NEW.id,'transcript','customer',unixepoch()*1000,NULL);
END;
CREATE INDEX request_rate_window ON store_requests(created_at);
