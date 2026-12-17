# syntax=docker/dockerfile:1
# VibeSite (maintained by Local Splash Deploy). Stage 1 renders the page templates in src/ with data/site.json into public/.
FROM python:3.13-slim AS render
WORKDIR /site
COPY build/requirements.txt build/requirements.txt
RUN pip install --no-cache-dir -r build/requirements.txt
COPY build/ build/
COPY src/ src/
COPY data/ data/
COPY config/ config/
# Fails the build when data/site.json or config/cta.json does not match its schema in build/.
RUN python build/render.py --src src --data data/site.json --config config/cta.json --schema build/cta.schema.json \
      --site-schema build/site.schema.json --out public

# Stage 2: static Apache. POST /v1/lead is proxied to the shared lead service at $LEADS_SERVICE_URL, and
# /vibesite-runtime/ to the shared browser runtime at $VIBESITE_RUNTIME_URL.
FROM httpd:2.4
# Coolify runs the healthcheck inside the container with curl or wget; the httpd image ships neither.
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl \
 && rm -rf /var/lib/apt/lists/*
RUN sed -i \
      -e 's/^#\(LoadModule rewrite_module\)/\1/' \
      -e 's/^#\(LoadModule proxy_module\)/\1/' \
      -e 's/^#\(LoadModule proxy_http_module\)/\1/' \
      -e 's/^#\(LoadModule headers_module\)/\1/' \
      -e 's/^#\(LoadModule deflate_module\)/\1/' \
      conf/httpd.conf \
 && echo 'Include conf/extra/site.conf' >> conf/httpd.conf \
 && rm -rf htdocs/*
COPY apache/site.conf conf/extra/site.conf
COPY --from=render /site/public/ htdocs/
# Defaults for the shared modules; Deploy's global variables (or the site's own) override them at run time.
ENV LEADS_SERVICE_URL=http://vibesite-lead-submit:8080 \
    VIBESITE_RUNTIME_URL=http://vibesite-runtime:8080
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 CMD curl --fail --silent http://127.0.0.1/ -o /dev/null || exit 1
