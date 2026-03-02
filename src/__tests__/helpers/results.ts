import { ok, err } from 'neverthrow';
import { HttpError } from '../../shared/errors/index.js';

export const TEST_UUID = '9a804ddc-b884-457f-8fb4-da7e7bf87ec7';
export const TEST_ACCOUNT_UUID = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';

export const mockConfig = {
  poliApiToken: 'test-token',
  poliAccountUuid: TEST_ACCOUNT_UUID,
  poliBaseUrl: 'https://foundation-api.poli.digital/v3',
};

/** Wraps data in a neverthrow Ok result */
export function okResult<T>(data: T) {
  return Promise.resolve(ok(data));
}

/** Creates a failed neverthrow Err result with an HttpError */
export function errResult(status = 422, message = 'Unprocessable Entity') {
  return Promise.resolve(err(new HttpError(status, message)));
}

/** Parses the JSON text from the first content block of a CallToolResult */
export function parseContent(result: { content: Array<{ type: string; text: string }> }) {
  return JSON.parse(result.content[0].text);
}
