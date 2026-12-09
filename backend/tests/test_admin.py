from tests.conftest import create_user, login


async def test_admin_endpoints_are_locked(client, member):
    # member (not admin) -> 403
    for method, path in (("get", "/api/admin/brokers"), ("get", "/api/admin/users"), ("get", "/api/admin/users.csv"), ("get", "/api/admin/bonuses"), ("get", "/api/admin/leads"), ("get", "/api/admin/leads.csv")):
        assert (await getattr(member, method)(path)).status_code == 403, path
    assert (await member.post("/api/admin/brokers", json={"slug": "xx", "name": "X"})).status_code == 403
    member.cookies.clear()
    for path in ("/api/admin/brokers", "/api/admin/users", "/api/admin/bonuses"):
        assert (await member.get(path)).status_code == 401, path


async def test_admin_can_create_edit_hide_and_set_partner(admin, valid_broker):
    r = await admin.post("/api/admin/brokers", json=valid_broker)
    assert r.status_code == 201, r.text
    created = r.json()
    assert created["affiliate_ib_link"] == "https://broker.example.com/?ref=abc"
    assert created["has_referral_link"] is True
    bid = created["id"]

    # public page shows it without the link
    pub = (await admin.get("/api/brokers/test-broker")).json()
    assert pub["faq"] == [{"question": "Q?", "answer": "A."}]
    assert "affiliate_ib_link" not in pub

    # partner + hide via PATCH
    assert (await admin.patch(f"/api/admin/brokers/{bid}", json={"is_partner": True})).json()["is_partner"] is True
    assert (await admin.patch(f"/api/admin/brokers/{bid}", json={"is_active": False})).json()["is_active"] is False
    assert (await admin.get("/api/brokers/test-broker")).status_code == 404
    assert (await admin.get(f"/api/admin/brokers/{bid}")).status_code == 200  # admin still sees it

    # PUT replaces content
    changed = {**valid_broker, "name": "Renamed", "is_active": True, "rating": 4.5}
    out = (await admin.put(f"/api/admin/brokers/{bid}", json=changed)).json()
    assert out["name"] == "Renamed" and out["rating"] == 4.5 and out["is_active"] is True

    # clearing the link via PATCH
    cleared = (await admin.patch(f"/api/admin/brokers/{bid}", json={"affiliate_ib_link": ""})).json()
    assert cleared["affiliate_ib_link"] is None and cleared["has_referral_link"] is False


async def test_broker_validation(admin, valid_broker):
    bad = [
        {**valid_broker, "slug": "Bad Slug"},
        {**valid_broker, "slug": "x"},
        {**valid_broker, "affiliate_ib_link": "http://insecure.example.com"},
        {**valid_broker, "affiliate_ib_link": "javascript:alert(1)"},
        {**valid_broker, "website_url": "ftp://x.example.com"},
        {**valid_broker, "rating": 7},
        {**valid_broker, "logo_path": "https://evil.example.com/x.png"},
        {**valid_broker, "logo_path": "/images/../secret"},
    ]
    for payload in bad:
        assert (await admin.post("/api/admin/brokers", json=payload)).status_code == 422, payload


async def test_duplicate_slug_is_409(admin, valid_broker):
    assert (await admin.post("/api/admin/brokers", json=valid_broker)).status_code == 201
    assert (await admin.post("/api/admin/brokers", json=valid_broker)).status_code == 409


async def test_patch_rejects_unknown_fields_and_bad_links(admin, valid_broker):
    bid = (await admin.post("/api/admin/brokers", json=valid_broker)).json()["id"]
    assert (await admin.patch(f"/api/admin/brokers/{bid}", json={"slug": "hijack"})).status_code == 422
    assert (await admin.patch(f"/api/admin/brokers/{bid}", json={"affiliate_ib_link": "http://x.example.com"})).status_code == 422
    assert (await admin.patch("/api/admin/brokers/9999", json={"is_active": True})).status_code == 404


async def test_users_list_and_csv_export_is_formula_safe(admin):
    await create_user("=cmd|calc@example.com")
    r = await admin.get("/api/admin/users")
    assert r.status_code == 200 and len(r.json()) == 2
    assert "password" not in r.text
    csv = await admin.get("/api/admin/users.csv")
    assert csv.status_code == 200 and csv.headers["content-type"].startswith("text/csv")
    assert "attachment" in csv.headers["content-disposition"]
    assert "'=cmd|calc@example.com" in csv.text
    assert "\n=cmd" not in csv.text and ",=cmd" not in csv.text


async def test_admin_can_list_and_export_leads(admin, client):
    payload = {"name": "=cmd Tester", "whatsapp": "+923001234567", "confirm_18": True, "consent": True, "source": "header", "interests": ["forex"]}
    assert (await client.post("/api/leads", json=payload)).status_code in (200, 201)
    rows = (await admin.get("/api/admin/leads")).json()
    assert len(rows) == 1 and rows[0]["whatsapp"] == "+923001234567" and rows[0]["consent"] is True and rows[0]["sent_to_sheet"] is False
    csv_resp = await admin.get("/api/admin/leads.csv")
    assert csv_resp.status_code == 200 and csv_resp.headers["content-type"].startswith("text/csv")
    assert csv_resp.headers["cache-control"] == "no-store"
    assert "'=cmd Tester" in csv_resp.text  # formula-safe
