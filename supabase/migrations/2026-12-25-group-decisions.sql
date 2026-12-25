-- What the trip owner chose on the agree/clash screen. Null until they
-- confirm; non-null while status = 'agree' means the guide is being built.
alter table trips add column if not exists group_decisions jsonb;
