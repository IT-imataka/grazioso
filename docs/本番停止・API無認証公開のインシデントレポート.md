# 本番停止・API無認証公開のインシデントレポート

Nov 15, 2026 · @たかし

GCP の無料トライアル終了で Cloud Run が停止し、本番の画面でデータが0件表示になった。復旧作業の中で、バックエンド API が認証なしで公開されており、URL を知っていれば誰でも顧客情報の取得や予約の削除ができる状態だったことが分かった。課金設定で復旧したうえで、Supabase の RLS 有効化と API への管理者認証の追加（PR #38）で塞いだ。

技術スタック：React 19 / TypeScript / Vite（フロント、Vercel）、Express（API、Cloud Run）、PostgreSQL（Supabase）

## 概要

| 項目 | 内容 |
| --- | --- |
| 影響1：本番停止 | API が 503/500 を返し、管理画面・空き状況ページともにデータが表示されなかった。停止開始は未特定で、17:23 ごろ復旧 |
| 影響2：無認証公開 | 運用開始（2026-08）から 11/15 まで、管理用 API と Supabase の REST API が誰でも読み書き・削除できる状態だった |
| データ | 消失なし（customers 4件、reservations 58件を確認） |
| 不正アクセス | Supabase の直近24時間のログで、REST API へのアクセスと DELETE/TRUNCATE は確認されなかった。それより前の期間は未確認 |
| 対応 PR | #38 |

## 経緯（JST）

| 時刻 | 出来事 |
| --- | --- |
| 〜11/15 | Supabase から「RLS が無効」の通知が定期的に届いていた。pg（Pool）経由でしか DB を使っていないため対応不要と判断していた |
| 10:46〜 | オーナーとみられる Safari からのアクセスがあった |
| 17:00ごろ | RLS 通知の事実確認を始めたところ、本番画面のデータが0件になっていることに気付いた |
| 17:09 | Cloud Run のログで、リクエストに 0ms で 500/503 が返っていることを確認した |
| 17:16 | GCP コンソールに「無料トライアルは終了しました」と表示されていた |
| 17:22 | 有料アカウントへアップグレードし、予算アラート（月500円）を作成した |
| 17:23ごろ | API が 200 を返すようになり、復旧した |
| 17:53 | Supabase の public テーブルで RLS を有効化し、未使用のポリシーを削除した |
| 18:45〜19:10ごろ | DB パスワードを再発行し、Secret Manager へ移行した。IAM 権限の付与漏れで新リビジョンが起動できず、旧パスワードのままの旧リビジョンが DB に接続できなかった（約25分の停止） |
| 19:22 | PR #38 をマージした。`SUPABASE_URL` が未設定だったため、Cloud Build による新リビジョンが起動に失敗した。旧リビジョンが稼働を続けたため影響はなかった |
| 19:30ごろ | `SUPABASE_URL` を設定して再デプロイし、管理者認証付きの API が本番に反映された |
| 19:50ごろ | 稼働時間チェック（5分間隔、メール通知）を設定した |

## 調査

### 本番停止

1. Supabase のテーブルを直接確認し、データが残っていることを確認した（customers 4件、reservations 58件）。直近24時間に DELETE/TRUNCATE のログはなかった。
2. フロントのビルド済み JS から API の URL を取り出して `curl` すると、全エンドポイントが 0.04 秒で 503 を返した。アプリまで到達せず、Cloud Run の前段で止められていると判断した。
3. GCP コンソールのバナーから、無料トライアルの終了で請求先アカウントが停止していたことが分かった。

フロントは API エラーを空配列として扱うため、「停止」ではなく「データ0件」に見えていた。

### 無認証公開

1. フロントの `supabaseClient.ts` が `VITE_SUPABASE_ANON_KEY` を読み込んでいた。`VITE_` 付きの環境変数はビルド時に値として JS に埋め込まれるため、anon キーは誰でも取得できる。
2. Supabase の Security Advisor と権限を確認した。`customers` と `reservations` は RLS が無効で、anon ロールに SELECT/INSERT/DELETE の権限が付いていた。
3. 同じくビルド済み JS に API の URL（`VITE_API_URL`）が含まれていた。DevTools の Network タブからも確認できる。
4. ログインせずに `GET /reservables` を実行すると、顧客名が返ってきた。Express に認証ミドルウェアはなく、CORS も全オリジンを許可していた。`/` も顧客一覧を返していた。
5. Supabase Auth のサインアップが有効（`disable_signup = false`）で、anon キーがあれば誰でもアカウントを作れた。

## 根本原因

### 1. 「隠れている」ことを防御だと考えていた（主因）

anon キーと API の URL は、ブラウザに渡す以上、利用者に必ず見える。見えないことを前提にしていたため、次の2つの入口が開いたままだった。

- **Supabase REST API**：pg（Pool）で DB に接続しているため、RLS は関係ないと判断していた。実際には、public スキーマのテーブルは PostgREST で自動的に公開されており、自分のアプリが使っていなくても anon キーで直接アクセスできた。
- **Express API**：管理画面は `ProtectedRoute` でログインを求めていたが、守っていたのは画面だけで、API には認証がなかった。

### 2. 誤ったポリシーが残っていた

`reservations` には `Enable read access for authenticated users`（ログイン済みユーザーなら全件読める）というポリシーがあった。RLS が無効だったため効いていなかったが、RLS を有効にするだけでは、サインアップした第三者が全予約を読める状態になるところだった。

### 3. クラウドの課金状態を監視していなかった

無料トライアルの終了期限を把握しておらず、死活監視もなかった。そのため、停止に気付くのが遅れた。

## 対応内容

### 停止への対応

- GCP を有料アカウントにアップグレードし、予算アラート（月500円、50/90/100%）を設定した。
- Cloud Run の最大インスタンス数を 20 から 3 に下げ、想定外のスケールによる課金を抑えた。
- Cloud Monitoring の稼働時間チェックで `/availability` を5分間隔で監視し、失敗したらメールで通知するようにした。DB を読むエンドポイントなので、DB の停止も検知できる。

### Supabase

```sql
alter table public.customers    enable row level security;
alter table public.reservations enable row level security;
drop policy "Enable read access for authenticated users" on public.reservations;
```

ポリシーを0件にし、PostgREST からのアクセスをすべて拒否した。バックエンドは `postgres` ロール（`BYPASSRLS`）で接続しているため影響を受けない。適用後、anon キーでの取得結果が `[]` になること、バックエンドの API が全件を返すことを確認した。

### API の認証（PR #38）

```ts
// middlewares/requireAuth.ts（抜粋）
const { payload } = await jwtVerify(token, jwks, {
  issuer: `${SUPABASE_URL}/auth/v1`,
  audience: "authenticated",
});
if (!payload.sub || !ADMIN_USER_IDS.includes(payload.sub)) {
  res.status(403).json({ message: "この操作を行う権限がありません" });
  return;
}
```

- Supabase の公開鍵（JWKS、ES256）で JWT を検証する。サーバーに秘密鍵を置く必要がない。
- サインアップが有効だとログイン済みであること自体には意味がないため、`ADMIN_USER_IDS` のホワイトリストで管理者を限定した。
- `/reservations` と `/reservables` を管理者専用にした。
- お客様向けに、開始・終了時刻だけを返す `GET /availability` を新設した。
- 顧客一覧を返していた `/` を、`{status:"ok"}` だけを返すヘルスチェックに置き換えた。
- CORS を `ALLOWED_ORIGINS` で本番ドメインに限定した。
- `SUPABASE_URL` が未設定なら起動時に例外で止めるようにした。設定漏れのまま「全リクエスト 401」で稼働するより、起動失敗で旧リビジョンを残す方が安全なため。
- フロントは、管理用 API の呼び出し9箇所すべてに `Authorization: Bearer <access_token>` を付与した。

デプロイは、フロント（新 API に対応）→ バックエンド（旧 API を閉じる）の順に行った。逆順だと、切り替わるまでの間に管理画面と空き状況ページがすべて 401 になるため。

### 付随：DB パスワードのローテーション

作業中に共有したスクリーンショットに、`DATABASE_URL` のパスワードの一部が写っていた。DB パスワードを再発行し、Cloud Run の平文の環境変数から Secret Manager（`database-url`）の参照に切り替えた。

## 検証

本番で次の結果を確認した。

| リクエスト | 期待 | 結果 |
| --- | --- | --- |
| anon キーで Supabase REST の `customers` / `reservations` | 中身が見えない | `[]` |
| `GET /` | ヘルスチェックのみ | `{"status":"ok"}` |
| `GET /availability` | 時間帯のみ | 200 |
| トークンなしで `GET /reservations` / `GET /reservables` / `DELETE /reservations/:id` | 拒否 | 401 |
| 偽造トークン、anon キーを Bearer に指定 | 拒否 | 401（ローカルで確認） |
| CORS（本番ドメイン / その他） | 本番ドメインのみ許可 | 想定どおり |
| Security Advisor | ERROR 0件 | ERROR 0件（INFO「RLS Enabled No Policy」は意図どおり） |

## 学びと残課題

### 学び

- **フロントに渡したものは公開情報**：`VITE_` の環境変数、API の URL、anon キーは隠せない。守る場所は API と DB の権限であり、「知られていないこと」は防御にならない。
- **画面のガードは API のガードではない**：`ProtectedRoute` はユーザー体験のための仕組みで、`curl` は素通りする。認可はサーバー側で行う。
- **「ログイン済み」と「権限がある」は別物**：サインアップが開いているなら、認証に加えて認可（ホワイトリストやロール）が必要。
- **警告は「自分の使い方」ではなく「外から何ができるか」で判断する**：RLS の通知を、自分が pg を使っていることを理由に無視していた。
- **設定漏れは起動時に止める（fail fast）**：`SUPABASE_URL` の未設定で新リビジョンは起動に失敗したが、旧リビジョンが残り、本番は止まらなかった。
- **シークレット化は権限まで含めて1つの作業**：Secret Manager に移しても、実行サービスアカウントに `Secret Accessor` がなければ起動できない。パスワードを変える前に、権限付与と新リビジョンの起動確認まで済ませる手順にする。
- **スクリーンショットは送る前に確認する**：接続文字列やキーが写っていないかを確認する。写った場合は、値を無効化（ローテーション）するのが唯一の確実な対策。

### 残課題

- [ ] 管理者アカウント（自分・オーナー）で、本番の登録・更新・削除が 200 になることを確認する。オーナーの UID が `ADMIN_USER_IDS` に含まれているか確認する。
- [ ] Supabase Auth の新規登録（Allow new users to sign up）をオフにする。
- [ ] Cloud Run のアクセスログで、運用開始以降に不審なアクセス（未知の送信元からの `DELETE` や一括取得）がなかったか確認する。
- [ ] 未使用の Supabase Auth アカウント（テスト用）を整理する。
- [ ] Dockerfile のベースイメージを Node 18（EOL）から Node 22 に更新する。
- [ ] 空き状況で、キャンセル済みの予約も「予約あり」として扱われている。仕様を確認する。
- [ ] API エラー時にフロントが空配列として表示する挙動を見直す。障害が「データ0件」に見えないよう、エラーを表示する。
