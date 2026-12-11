"""Exercise the standalone planner without a server or account."""
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

URL = Path(__file__).resolve().parents[1].joinpath('index.html').as_uri()

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(URL + '#today')
    expect(page.get_by_text('No events today.')).to_be_visible()
    expect(page.get_by_text('Nothing due today.')).to_be_visible()

    page.get_by_role('navigation').get_by_role('link', name='Tasks').click()
    capture = page.get_by_role('form', name='Add a task')
    expect(capture.get_by_label('Due date')).to_be_hidden()
    capture.get_by_label('Task name').fill('Send the travel paperwork')
    capture.get_by_text('Due date, estimate, or priority').click()
    # Use calendar fields rather than the test runner's timezone.
    today = page.evaluate("() => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-'); }")
    capture.get_by_label('Due date').fill(today)
    capture.get_by_label('Important').check()
    capture.get_by_role('button', name='Add task', exact=True).click()
    capture.get_by_label('Task name').fill('Pick up prescription')
    capture.get_by_label('Task name').press('Enter')

    task = page.locator('.task-entry').filter(has_text='Send the travel paperwork')
    task.get_by_text('Small steps', exact=False).click()
    task.get_by_role('textbox', name='New step').fill('Find the email')
    task.get_by_role('button', name='Add step').click()
    task.get_by_role('button', name='Edit Find the email', exact=True).click()
    expect(task.get_by_role('textbox', name='Step name')).to_be_focused()
    task.get_by_role('textbox', name='Step name').fill('Find the confirmation email')
    task.get_by_role('button', name='Save step').click()
    expect(task.get_by_role('button', name='Edit Find the confirmation email')).to_be_focused()

    page.get_by_role('navigation').get_by_role('link', name='Calendar').click()
    page.get_by_role('button', name='Add event').click()
    page.get_by_role('form', name='Add event').get_by_label('Event title').fill('Lunch with Maya')
    page.get_by_role('form', name='Add event').get_by_role('button', name='Add event').click()
    page.get_by_role('navigation').get_by_role('link', name='Today').click()
    commitments = page.get_by_role('region', name='Today’s commitments')
    expect(commitments.get_by_text('Send the travel paperwork', exact=True)).to_be_visible()
    expect(commitments.get_by_text('Lunch with Maya', exact=True)).to_be_visible()
    expect(page.get_by_role('heading', name='Find the confirmation email')).to_be_visible()

    chooser = page.get_by_role('button', name='Choose another')
    chooser.focus()
    chooser.press('Enter')
    option = page.get_by_role('button', name='Pick up prescription', exact=False)
    expect(option).to_be_focused()
    option.press('Escape')
    expect(chooser).to_be_focused()
    chooser.press('Enter')
    option.press('Enter')
    expect(page.get_by_role('heading', name='Pick up prescription')).to_be_visible()
    expect(page.get_by_role('button', name='Mark complete')).to_be_focused()
    page.get_by_role('navigation').get_by_role('link', name='Progress').click()
    page.get_by_role('navigation').get_by_role('link', name='Today').click()
    expect(page.get_by_role('heading', name='Find the confirmation email')).to_be_visible()
    page.get_by_role('button', name='Complete step').click()
    expect(page.get_by_role('region', name='Finished today')).to_contain_text('1 small step')
    expect(page.get_by_role('region', name='Finished today')).to_contain_text('1 task')
    assert not errors, errors
    browser.close()
    print('PASS standalone capture, step editing, Today commitments, choice, and progress')
