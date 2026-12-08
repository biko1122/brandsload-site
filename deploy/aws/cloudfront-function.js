// CloudFront Function (viewer request, runtime cloudfront-js-2.0).
// S3 does not know clean addresses, so this maps /about -> /about.html and /fr/ -> /fr/index.html,
// and sends old .html addresses to the clean one (one address per page, good for search engines).
function handler(event) {
  var request = event.request;
  var uri = request.uri;

  if (uri === '/fr' || uri === '/ar') {
    return { statusCode: 301, statusDescription: 'Moved Permanently', headers: { location: { value: uri + '/' } } };
  }
  if (uri.length > 5 && uri.slice(-5) === '.html' && uri !== '/404.html') {
    var clean = uri.slice(0, -5);
    if (clean.slice(-6) === '/index') clean = clean.slice(0, -5);
    return { statusCode: 301, statusDescription: 'Moved Permanently', headers: { location: { value: clean || '/' } } };
  }
  if (uri.slice(-1) === '/') request.uri = uri + 'index.html';
  else if (uri.indexOf('.') === -1) request.uri = uri + '.html';
  return request;
}
