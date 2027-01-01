import ael
import ael.ref
import ael.impl

# メモアプリのサンプル。リポジトリに合わせて書き換える。
# 書き方: https://github.com/twu-o/.github/blob/main/docs/spec.md

ael.Requirement("save_note_offline") {
    title = "オフラインでメモを保存できる"
    statement = "利用者はオフラインでもメモを保存でき、次に開いたときに同じ内容が表示される。"
    description = "保存先は端末だけとし、同期は対象外とする。"
}

ael.Invariant("no_silent_data_loss") {
    title = "保存に失敗しても入力した内容が失われない"
    statement = "保存に失敗したときはエラーを表示し、入力中の内容を画面に残す。"
    category = "safety"
    scope = [ref.component("note_store")]
}

ael.Constraint("works_without_account") {
    title = "アカウントなしで利用できる"
    statement = "メモの作成、閲覧、削除に、アカウント登録やログインを必要としない。"
    category = "policy"
    scope = [ref.component("note_store")]
}

ael.Component("note_store") {
    title = "メモの保存"
    statement = "端末へのメモの保存、読み込み、削除を担当する。"
    satisfies = [ref.requirement("save_note_offline")]
    preserves = [ref.invariant("no_silent_data_loss")]
}

ael.Operation(ref.component("note_store"), "save_note") {
    title = "メモを保存する"
    statement = "入力した内容を端末に保存し、成功したときだけ「保存しました」と表示する。"
    errors = {storage_full = "保存を中止して容量不足のエラーを表示し、入力中の内容を画面に残す。"}
    satisfies = [ref.requirement("save_note_offline")]
    preserves = [ref.invariant("no_silent_data_loss")]
}

ael.Decision("local_first_storage") {
    title = "端末への保存を優先する"
    statement = "メモは端末に保存し、サーバーとの同期は別の機能とする。"
    rationale = "オフラインでも入力した内容が失われないことを最優先とするため。"
    motivated_by = [ref.requirement("save_note_offline"), ref.constraint("works_without_account")]
    governs = [ref.component("note_store")]
    assumes = [ref.assumption("browser_storage_persists")]
    rejected_alternatives = {
        server_only = "オフラインでは保存できず、入力した内容が失われる。"
    }
}

ael.Assumption("browser_storage_persists") {
    title = "端末のデータは保持される"
    statement = "利用者が削除しない限り、ブラウザーと端末は保存したデータを保持する。"
    if_broken = "保存に成功したメモが失われる。"
}

# コードとテストを追加したら、下の Gap を次のように書き換えて ael pin を実行する。
# symbol は、describe("store") の中の test("keeps draft when save fails") を指す。
#
# impl.Bind(ref.component("note_store")) {
#     owns = [impl.glob("src/store/**")]
# }
# impl.Bind(ref.invariant("no_silent_data_loss")) {
#     verified_by = [impl.symbol("store::keeps_draft_when_save_fails", purpose = "保存に失敗したとき、エラーが表示され、入力中の内容が残ることを確認する")]
# }

impl.Bind(ref.invariant("no_silent_data_loss")) {
    unverified = [impl.Gap {reason = "コードとテストがまだないため、保存の失敗を無視する実装を検出できない。"}]
}
