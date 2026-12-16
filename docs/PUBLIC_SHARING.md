# 公開行程與權限

## 公開頁面會顯示的資料

只有在行程編輯表單勾選「公開行程摘要」的行程會出現在 `/public`。訪客可讀取行程名稱、起訖日期，以及活動名稱、時間與類別；收藏項目則公開標題、網址、來源、分類與標籤。訂位資料、費用、旅伴、備註、地址、座標、圖片和封面圖片不會複製到公開資料。

公開資料存於 Firestore `publicTrips/{tripId}`。`functions/src/publicTrip.ts` 以欄位白名單建立投影；Cloud Functions 在行程、計畫或收藏資料變更時更新投影，取消公開或刪除行程時移除投影。前端對 `publicTrips` 僅有讀取權限。

公開行程使用與登入者相同的行程時間軸及底部七項導覽。收藏頁顯示公開收藏欄位；預訂、記帳、準備及更多頁在公開模式保持空白唯讀，不讀取私人資料。

## 部署

部署 Firestore 規則、Cloud Functions 與 Hosting：

```powershell
firebase deploy --only firestore:rules,functions,hosting
```

既有行程預設不公開。部署後，登入白名單帳號編輯行程並勾選公開即可產生公開副本。Function 需要 Firestore 讀取與寫入權限；使用 Firebase Admin SDK 時會略過 Firestore Security Rules。

## 圖片連結注意事項

公開副本不包含任何圖片 URL。但目前 Storage 規則允許公開讀取，舊有 Firebase 下載連結也可能持有可直接讀取的 download token；因此不應把私人票券或個資圖片上傳到現有公開儲存區。若要讓圖片本身也只能由白名單登入者讀取，需另行遷移到受驗證的圖片讀取方式並處理既有 token。

## 權限維持

白名單使用者仍可讀寫所有完整行程與子集合。一般訪客僅能讀取 `publicTrips` 投影，不能讀取 `trips`、`plans`、`expenses`、`collections`、`backups` 或白名單文件。
