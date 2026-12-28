#!/usr/bin/perl
use strict;
use warnings;
use FindBin;
use IO::Socket::INET;
use IO::Select;
use Digest::SHA;

# Keep the same origin on every launch: changing the port hides the player's save.
my $host = '127.0.0.1:41739';
my $root = "$FindBin::Bin/Game";
die "Keep the Game folder beside this launcher.\n" unless -f "$root/index.html" && !-l $root && !-l "$root/index.html";
# The built page names its versioned scripts. Remember this copy at startup,
# not the files a later extraction might put in its place.
open my $page, '<:raw', "$root/index.html" or die "Cannot read the game page.\n";
my $copy = Digest::SHA->new(256)->add($root, "\0")->addfile($page)->hexdigest;
close $page;
# Revalidate warm land requests within this launch, never across player upgrades.
my $launch = Digest::SHA::sha256_hex($copy, $$, time, rand());
$SIG{PIPE} = 'IGNORE';

sub same_game {
    # A busy port alone is not permission to open whatever is listening there.
    local $SIG{ALRM} = sub { die "Timeout\n" };
    my $match = eval {
        alarm 3;
        my $peer = IO::Socket::INET->new(PeerAddr => $host, Proto => 'tcp', Timeout => 2) or die;
        print $peer "GET / HTTP/1.1\r\nHost: $host\r\nConnection: close\r\n\r\n" or die;
        my $reply = '';
        while (length($reply) < 4096 && index($reply, "\r\n\r\n") < 0) {
            sysread($peer, my $part, 1024) or last;
            $reply .= $part;
        }
        $reply =~ /\AHTTP\/1\.1 200 OK\r\nX-Dusk-Knight-Copy: \Q$copy\E\r\n/;
    };
    alarm 0;
    return $match;
}

my $server = IO::Socket::INET->new(LocalAddr => $host, Proto => 'tcp', Listen => 64, ReuseAddr => 1);
unless ($server) {
    die "Cannot open $host. If another Dusk Knight copy is running, stop it with Control-C in its Terminal window and try again. Leave unrelated programs alone.\n"
        unless same_game();
    print "Dusk Knight is already running. Keep the original Terminal window open.\n";
}
my %mime = (
    html => 'text/html; charset=utf-8', js => 'text/javascript', css => 'text/css',
    webmanifest => 'application/manifest+json', json => 'application/json', ttf => 'font/ttf',
    png => 'image/png', webp => 'image/webp', ico => 'image/x-icon', txt => 'text/plain',
);
$| = 1;
print "Dusk Knight: http://$host/\n";
print "Leave this window open while playing. Press Control-C to stop.\n" if $server;
system('/usr/bin/open', "http://$host/") if $^O eq 'darwin';
exit 0 unless $server;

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
    my @info = stat $in or return;
    my $size = $info[7];
    my $validator = '';
    if ($path =~ m{\A/assets/la[1-8]/}) {
        # Same open file, identity, length, modification and change times.
        my $tag = 'W/"' . Digest::SHA::sha256_hex(join ':', $launch, $path, @info[0,1,7,9,10]) . '"';
        $validator = "ETag: $tag\r\n";
        if ($request =~ /\r\nIf-None-Match: *\Q$tag\E\r\n/i) {
            print $socket "HTTP/1.1 304 Not Modified\r\n$validator", "Cache-Control: no-cache\r\nConnection: close\r\n\r\n";
            return 1;
        }
    }
    print $socket "HTTP/1.1 200 OK\r\nX-Dusk-Knight-Copy: $copy\r\nContent-Type: $mime{$ext}\r\nContent-Length: $size\r\n$validator",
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
