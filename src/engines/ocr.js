import corePath from 'tesseract.js-core/tesseract-core-lstm.wasm.js?url';
import workerPath from 'tesseract.js/dist/worker.min.js?url';
import modelPath from '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz?url';

const absolute = path => new URL(path, location.href).href;

// Telugu and Hindi models ship with the Application Kit in public/ready/vendor/lang.
// They load only when someone picks those languages.
export const ocrLanguages = ['English', 'Telugu', 'Hindi', 'English + Telugu', 'English + Hindi'];
const codes = {
  English: ['eng'], Telugu: ['tel'], Hindi: ['hin'],
  'English + Telugu': ['eng', 'tel'], 'English + Hindi': ['eng', 'hin'],
};

function languageSetup(language) {
  const langs = codes[language] ?? codes.English;
  if (langs.length === 1 && langs[0] === 'eng') return { langs, langPath: new URL('.', absolute(modelPath)).href };
  return { langs, langPath: absolute(import.meta.env.BASE_URL + 'ready/vendor/lang/') };
}

export async function withOcr(signal, run, language = 'English') {
  signal?.throwIfAborted();
  const { createWorker, OEM } = await import('tesseract.js');
  signal?.throwIfAborted();
  const { langs, langPath } = languageSetup(language);
  let rejectJob;
  const interrupted = new Promise((_, reject) => { rejectJob = reject; });
  const onAbort = () => rejectJob(signal.reason);
  signal?.addEventListener('abort', onAbort, { once: true });
  let worker;
  try {
    const loading = createWorker(langs, OEM.LSTM_ONLY, {
      workerPath: absolute(workerPath),
      workerBlobURL: false,
      corePath: absolute(corePath),
      langPath,
      errorHandler: value => rejectJob(new Error(String(value))),
    }).then(result => {
      if (signal?.aborted) void result.terminate();
      return result;
    });
    worker = await Promise.race([loading, interrupted]);
    return await Promise.race([run(worker), interrupted]);
  } finally {
    signal?.removeEventListener('abort', onAbort);
    await worker?.terminate();
  }
}
