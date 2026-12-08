# Hosting the Brandsload site on AWS (S3 + CloudFront)

The site is plain static files in `site/`. No server code is needed.
`python build.py` regenerates `site/` and `deploy/aws/response-headers-policy.json`.

## One-time setup (AWS console)

1. **S3 bucket**: create a private bucket (for example `brandsload-site`), block all public access. Region: the one closest to your visitors.
2. **CloudFront distribution**:
   - Origin: the S3 bucket, with **Origin Access Control (OAC)** (the console offers to update the bucket policy; accept).
   - Viewer protocol policy: **Redirect HTTP to HTTPS**. Compress objects: on.
   - Default root object: `index.html`.
   - **Function association** (Viewer request): create a CloudFront Function from `cloudfront-function.js` in this folder, publish it, attach it.
   - **Response headers policy**: create one from `response-headers-policy.json` (Policies > Response headers > Create, paste the JSON values) and attach it to the default behavior. This sends the CSP, HSTS and other security headers.
   - **Custom error response**: HTTP 404 (and 403, which S3 returns for missing files) -> response page path `/404.html`, HTTP response code 404.
3. **Domain and certificate**: request a free certificate in AWS Certificate Manager (region us-east-1) for your domain, add it to the distribution, and point your domain's DNS (Route 53 or your registrar) to the CloudFront address. Use `https://brandsload.com/` as the final address (the site's canonical links already use it).

## Every deploy (PowerShell, from the project folder)

```powershell
python build.py
aws s3 sync site s3://YOUR-BUCKET --delete --exclude "*.html" --cache-control "public,max-age=86400"
aws s3 sync site s3://YOUR-BUCKET --exclude "*" --include "*.html" --cache-control "public,max-age=0,must-revalidate" --content-type "text/html; charset=utf-8"
aws cloudfront create-invalidation --distribution-id YOUR-DISTRIBUTION-ID --paths "/*"
```

`aws configure` once with an IAM user that can write to the bucket and create invalidations (do not use the root account).

## After the first deploy, check

- `https://brandsload.com/about`, `/fr/`, `/ar/services/ecommerce` open; `/about.html` redirects to `/about`.
- A wrong address shows the 404 page with status 404.
- securityheaders.com gives an A grade, and the 3D laptop and demos still load (the CSP only allows this site's own files).
- Old WordPress addresses: add redirects (301) from each old URL to its new page, either in the CloudFront Function or at your DNS/host before switching over.
