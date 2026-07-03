# Deploy link cố định

Trang này là web tĩnh, nên cách dễ nhất là dùng GitHub Pages.

## 1. Đăng nhập GitHub

```powershell
gh auth login
```

Chọn:

- GitHub.com
- HTTPS
- Login with a web browser

## 2. Tạo repo và đẩy code

Chạy trong folder `guns-lol-late-night`:

```powershell
git init
git add .
git commit -m "Deploy Minmax profile"
gh repo create minmax-profile --public --source . --remote origin --push
```

## 3. Bật GitHub Pages

```powershell
gh api repos/:owner/minmax-profile/pages -X POST -f source[branch]=main -f source[path]=/
```

Sau khi bật xong, link sẽ có dạng:

```text
https://USERNAME.github.io/minmax-profile/
```

Nếu muốn tên miền riêng như `minmax.xyz`, mua domain rồi trỏ DNS về GitHub Pages.
