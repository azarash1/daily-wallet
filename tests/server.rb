# Test server for Daily Wallet. Serves the test page at / and the app at /app/
# (a sub-path, like GitHub Pages). GET /__offline makes it refuse connections for
# 20 seconds, so the test page can check that the app still opens offline.
#
# Run:  ruby tests/server.rb        then open http://localhost:8123
# The page title ends as "DONE <n> passed <n> failed".
require 'webrick'

tests = __dir__
app = File.expand_path('..', __dir__)
port = (ARGV[0] || 8123).to_i
mime = WEBrick::HTTPUtils::DefaultMimeTypes.merge('webmanifest' => 'application/manifest+json', 'js' => 'text/javascript')

trap('INT') { exit }
trap('TERM') { exit }

loop do
  server = WEBrick::HTTPServer.new(
    Port: port, BindAddress: '127.0.0.1', DocumentRoot: tests, MimeTypes: mime,
    AccessLog: [], Logger: WEBrick::Log.new($stderr, WEBrick::Log::WARN)
  )
  server.mount('/app', WEBrick::HTTPServlet::FileHandler, app)
  go_offline = false
  server.mount_proc('/__offline') do |_req, res|
    res.body = 'going offline for 20s'
    go_offline = true
    Thread.new { sleep 0.3; server.shutdown }
  end
  $stderr.puts "listening on http://localhost:#{port}"
  server.start # blocks until shutdown
  break unless go_offline
  $stderr.puts 'offline for 20s'
  sleep 20
end
