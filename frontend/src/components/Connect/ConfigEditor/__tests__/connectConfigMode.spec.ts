import connectConfigMode from 'components/Connect/ConfigEditor/connectConfigMode';

const tokenType = (line: string, text: string) =>
  connectConfigMode
    .getTokenizer()
    .getLineTokens(line, 'start')
    .tokens.find((t: { type: string; value: string }) => t.value.includes(text))
    ?.type;

describe('connectConfigMode', () => {
  it.each(['"3306"', '"-1"', '"0.25"', '"true"', '"false"'])(
    'colors the quoted value %s like a number',
    (value) => {
      expect(tokenType(`"key": ${value},`, value)).toEqual('constant.language');
    }
  );

  it.each(['"3 days"', '"trueish"', '"10.0.0.1"', '"a,1"'])(
    'keeps %s a string',
    (value) => {
      expect(tokenType(`"key": ${value},`, value.slice(1, -1))).toEqual(
        'string'
      );
    }
  );

  it('keeps names as names', () => {
    expect(tokenType('"8080": "x"', '8080')).toEqual('variable');
    expect(tokenType('"true": "x"', 'true')).toEqual('variable');
  });
});
