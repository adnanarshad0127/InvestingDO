# YourBrand website

Trading education, broker comparison and sign-up bonuses, in the FXVibe dark-green look.

**Start here**

1. Install Python 3.12+ (tick "Add python.exe to PATH") and Node.js LTS. Docker Desktop is optional.
2. Double-click `start-site.bat`. The first run takes a few minutes; it opens the site at http://localhost:3000.
3. Sign up on the site, then double-click `make-admin.bat` and type the same email to unlock `/admin`.
4. Double-click `import-brokers.bat` to load the 16 real brokers and their offers (facts only, no ratings or referral links; check them before you promote anything). It restarts the site.
5. Read `WEBSITE_GUIDE.md` - it explains every page, file and setting, and lists what still needs your own content.

`stop-site.bat` closes the site (your data is kept). Never run `docker compose down -v`: it erases the database.
