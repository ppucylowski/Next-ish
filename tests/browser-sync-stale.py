from playwright.sync_api import sync_playwright, expect
import json
URL='http://localhost:8769/'
def add(page, title):
    page.goto(URL+'#tasks')
    page.locator('#task-composer [name=title]').fill(title)
    page.locator('#task-composer [name=title]').press('Enter')
def edit(page, old, new):
    page.goto(URL+'#tasks')
    page.get_by_role('button', name='Edit '+old, exact=True).click()
    page.locator('#task-editor [name=title]').fill(new)
    page.locator('#task-editor [name=title]').press('Enter')
def sync(page):
    page.goto(URL+'#settings')
    page.get_by_role('button',name='Sync now').click()
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    contexts=[browser.new_context() for _ in range(3)]
    pages=[context.new_page() for context in contexts]
    for page in pages: page.on('dialog',lambda d: d.accept())
    first, second, third=pages
    add(first,'Original')
    first.goto(URL+'#settings')
    first.get_by_role('link',name='Sign in with email').click()
    first.get_by_role('button',name='Confirm transfer and sync').click()
    expect(first.locator('#sync-status')).to_have_text('Planner is synced.')
    for page in (second,third):
        page.goto(URL+'#settings')
        page.get_by_role('link',name='Sign in with email').click()
        expect(page.locator('#sync-status')).to_have_text('Planner is synced.')
    contexts[1].set_offline(True)
    contexts[2].set_offline(True)
    edit(second,'Original','Second')
    edit(third,'Original','Third')
    add(third,'Unrelated remote task')
    edit(first,'Original','First')
    sync(first)
    expect(first.locator('#sync-status')).to_have_text('Planner is synced.')
    contexts[1].set_offline(False)
    sync(second)
    expect(second.get_by_text('Conflict for First',exact=True)).to_be_visible()
    pending=[]
    def hold(route):
        if route.request.method=='POST' and json.loads(route.request.post_data).get('action')=='resolve': pending.append(route)
        else: route.continue_()
    second.route('**/account/planner',hold)
    second.get_by_role('button',name='Choose version 1').click()
    second.wait_for_timeout(300)
    assert len(pending)==1
    contexts[2].set_offline(False)
    sync(third)
    expect(third.get_by_text('Conflict for First',exact=True)).to_be_visible()
    pending[0].continue_()
    expect(second.locator('#sync-status')).to_contain_text('account planner changed',ignore_case=True)
    second.get_by_role('link',name='Tasks',exact=True).click()
    expect(second.get_by_text('Unrelated remote task',exact=True)).to_be_visible()
    browser.close()
    print('PASS stale conflict choice retains unrelated remote changes')
