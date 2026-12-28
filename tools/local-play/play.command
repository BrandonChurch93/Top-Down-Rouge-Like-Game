#!/usr/bin/perl
use strict;
use warnings;
use FindBin;
use IO::Socket::INET;
use IO::Select;

# Keep the same origin on every launch: changing the port hides the player's save.
my $host = '127.0.0.1:41739';
my $root = "$FindBin::Bin/Game";
die "Keep the Game folder beside this launcher.\n" unless -f "$root/index.html" && !-l $root;
my $server = IO::Socket::INET->new(LocalAddr => $host, Proto => 'tcp', Listen => 64, ReuseAddr => 1)
    or die "Cannot open $host. Close the previous launcher, then open this one again.\n";
my %mime = (
    html => 'text/html; charset=utf-8', js => 'text/javascript', css => 'text/css',
    webmanifest => 'application/manifest+json', json => 'application/json', ttf => 'font/ttf',
    png => 'image/png', webp => 'image/webp', ico => 'image/x-icon', txt => 'text/plain',
);
$| = 1;
$SIG{PIPE} = 'IGNORE';
print "Dusk Knight: http://$host/\nLeave this window open while playing. Press Control-C to stop.\n";
system('/usr/bin/open', "http://$host/") if $^O eq 'darwin';

sub serve {
    my ($socket, $request) = @_;
    return unless $request =~ m{\AGET (/[^\s?]*) HTTP/1\.[01]\r\n};
    my $path = $1;
    return unless $request =~ /\r\nHost: *\Q$host\E\r\n/i;
    $path = '/index.html' if $path eq '/';
    return unless $path =~ m{\A/(?:index\.html|manifest\.webmanifest|assets/(?:[\w~-][\w.~-]*/)*[\w~-][\w.~-]*)\z};
    my ($ext) = $path =~ /\.(\w+)\z/;
    return unless $ext && $mime{$ext};
    my $file = $root;
    for my $part (split '/', substr($path, 1)) {
        $file .= "/$part";
        return if -l $file;
    }
    return unless -f $file;
    open my $in, '<:raw', $file or return;
    my $size = -s $in;
    print $socket "HTTP/1.1 200 OK\r\nContent-Type: $mime{$ext}\r\nContent-Length: $size\r\n",
        "Cross-Origin-Resource-Policy: same-origin\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n";
    while (read($in, my $block, 65536)) { print $socket $block or last; }
    return 1;
}

# A browser may open speculative connections before it sends a request.
my $clients = IO::Select->new($server);
my %headers;
while (1) {
    for my $client ($clients->can_read) {
        if ($client == $server) {
            my $new = $server->accept;
            $clients->add($new) if $new;
            next;
        }
        if (sysread($client, my $chunk, 8192)) {
            $headers{$client} .= $chunk;
            next if length($headers{$client}) < 16384 && index($headers{$client}, "\r\n\r\n") < 0;
            unless (serve($client, $headers{$client})) {
                print $client "HTTP/1.1 404 Not Found\r\nConnection: close\r\nContent-Length: 0\r\n\r\n";
            }
        }
        delete $headers{$client};
        $clients->remove($client);
        close $client;
    }
}
