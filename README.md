# dev-helper

CLI coding agent برای ساخت پروژه‌های Next.js با shadcn، react-query و تقویم فارسی.

## نصب

\`\`\`bash
npm install
npm run build
npm link
\`\`\`

## پیکربندی

فایل `.dev-helper.json` در دایرکتوری کاری یا متغیرهای محیطی:

\`\`\`json
{
  "baseURL": "https://api.avalai.ir/v1",
  "apiKey": "YOUR_AVALAI_API_KEY",
  "model": "gpt-5.4"
}
\`\`\`

یا:

\`\`\`bash
export AVALAI_API_KEY=your_key_here
export AVALAI_BASE_URL=https://api.avalai.ir/v1
export DEV_HELPER_MODEL=gpt-5.4
\`\`\`

## استفاده

\`\`\`bash
# با فایل
dev-helper build -b business.txt -s swagger.json -n my-project

# یا interactive
dev-helper build -n my-project
\`\`\`

پروژه ساخته می‌شود و برای هر فایل تولید شده سوال می‌کند:
- **Accept**: این فایل نوشته شود
- **Reject**: رد شود
- **Always accept**: تمام فایل‌های بعدی بدون سوال نوشته شوند

## ساختار تولید شده

- `src/providers/query-provider.tsx` - React Query provider
- `src/components/ui/date-picker.tsx` - تقویم فارسی
- `src/lib/api-client.ts` - HTTP client با type safety
- سایر صفحات، componentها و APIها بر اساس business

## توسعه

\`\`\`bash
npm run dev -- build -n test-project
\`\`\`
\`\`\`
