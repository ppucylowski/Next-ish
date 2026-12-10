from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import json
URL='http://localhost:8769/'
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    owner=browser.new_context().new_page()
    owner.on('dialog', lambda d: d.accept())
    owner.goto(URL+'#tasks')
    owner.locator('#task-composer [name=title]').fill('Account task')
    owner.locator('#task-composer [name=title]').press('Enter')
    owner.goto(URL+'#settings')
    owner.get_by_role('link',name='Sign in with email').click()
    owner.get_by_role('button',name='Confirm transfer and sync').click()
    expect(owner.locator('#sync-status')).to_have_text('Planner is synced.')
    task=owner.evaluate("() => JSON.parse(localStorage.getItem('adhd-planner-data-v3')).tasks[0]")
    for skip in (False, True):
        page=browser.new_context().new_page()
        page.on('dialog', lambda d: d.accept())
        page.goto(URL)
        local=dict(task, title='Local task '+str(skip))
        page.evaluate("v => localStorage.setItem('adhd-planner-data-v3', JSON.stringify({version:2,tasks:[v],events:[]}))", local)
        page.reload()
        page.goto(URL+'#settings')
        page.get_by_role('link',name='Sign in with email').click()
        if skip: page.locator('select[name="duplicate-0"]').select_option('remote-0')
        pending=[]
        def hold(route):
            if route.request.method == 'POST' and json.loads(route.request.post_data).get('action') == 'transfer': pending.append(route)
            else: route.continue_()
        page.route('**/account/planner', hold)
        page.get_by_role('button',name='Confirm transfer and sync').click()
        page.wait_for_timeout(300)
        assert len(pending)==1, 'transfer was not intercepted'
        page.get_by_role('link', name='Tasks', exact=True).click()
        page.get_by_role('button', name='Edit '+local['title'], exact=True).click()
        page.locator('#task-editor [name=title]').fill('Edited '+str(skip))
        page.locator('#task-editor [name=title]').press('Enter')
        pending[0].continue_()
        expect(page.locator('#sync-status')).to_have_text('Planner is synced.', timeout=10000)
        page.reload()
        expect(page.get_by_text('Account task',exact=True)).to_be_visible()
        expect(page.get_by_text('Edited '+str(skip),exact=True)).to_be_visible()
        page.context.close()
    sync_button=owner.get_by_role('button', name='Sync now')
    sync_button.focus()
    sync_button.press('Enter')
    owner.wait_for_function("JSON.parse(localStorage.getItem('adhd-planner-data-v3')).tasks.some(task => task.title === 'Edited True')")
    expect(owner.locator('#sync-status')).to_have_text('Planner is synced.')
    expect(owner.get_by_role('button', name='Sync now')).to_be_focused()
    static=browser.new_page()
    html=Path('index.html').read_text()
    requests=[]
    def serve(route):
        requests.append(route.request.url)
        if route.request.url == 'https://static.example/': route.fulfill(status=200,content_type='text/html',body=html)
        else: route.fulfill(status=404,body='')
    static.route('https://static.example/**', serve)
    static.goto('https://static.example/#settings')
    expect(static.get_by_text('Planner account',exact=True)).to_have_count(0)
    static.wait_for_timeout(500)
    assert not any('planner-offline.js' in request or '/account/' in request for request in requests), requests
    browser.close()
    print('PASS transfer collision and excluded-item edits; static HTTPS hosting')
