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
sub incomplete {
    die "Dusk Knight cannot load Game/$_[0].\n"
      . "Extract the entire ZIP into a new folder. Do not replace the old copy.\n"
      . "Run Play Dusk Knight.command beside Game. Use the same browser profile for your saves.\n";
}
incomplete('index.html') unless -f "$root/index.html" && !-l $root && !-l "$root/index.html";
# The built page names its versioned scripts. Remember this copy at startup,
# not the files a later extraction might put in its place.
open my $page, '<:raw', "$root/index.html" or incomplete('index.html');
my $html = do { local $/; <$page> };
close $page;
my $copy = Digest::SHA::sha256_hex($root, "\0", $html);
# The entry itself must load before Retry can appear. Check the build's
# startup script sizes too, without scanning the art or opening a browser.
my ($entry) = $html =~ m{<script\b[^>]*\bsrc=["'](?:\./|/)?(assets/[\w.~-]+\.js)["']};
incomplete('index.html') unless $entry;
my %scripts = ($entry => 0);
while ($html =~ m{"(assets/[\w.~-]+\.js)"\s*:\s*(\d+)}g) {
    $scripts{$1} = $2;
}
for my $script (sort keys %scripts) {
    my $file = "$root/$script";
    incomplete($script) unless !-l "$root/assets" && !-l $file && -f $file && -r $file && -s $file
        && (!$scripts{$script} || -s $file == $scripts{$script});
}
# Revalidate warm land requests within this launch, never across player upgrades.
my $launch = Digest::SHA::sha256_hex($copy, $$, time, rand());
$SIG{PIPE} = 'IGNORE';

sub running_copy {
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
        $reply =~ /\AHTTP\/1\.1 200 OK\r\nX-Dusk-Knight-Copy: ([a-f0-9]{64})\r\n/ ? $1 : undef;
    };
    alarm 0;
    return $match;
}

my $server = IO::Socket::INET->new(LocalAddr => $host, Proto => 'tcp', Listen => 64, ReuseAddr => 1);
unless ($server) {
    my $running = running_copy();
    die "Cannot open $host. Leave unrelated programs alone. Try again when the address is free.\n"
        unless defined $running;
    die "Another copy of Dusk Knight is running. Return to the old tab.\n"
      . "If saving works, pause any ride and choose Leave, then Save and Leave.\n"
      . "If saving is blocked, finish the ride if possible. Choose Export code and keep the .txt file or full code before closing.\n"
      . "Backups do not include unfinished rides.\n"
      . "Close its tab and press Control-C in its launcher Terminal. Then open this launcher again in the same browser profile.\n"
        unless $running eq $copy;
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

my $update_notice = 0;
sub response {
    my ($request) = @_;
    return unless $request =~ m{\AGET (/[^\s?]*)(\?retry=[1-9][0-9]*)? HTTP/1\.[01]\r\n};
    my ($path, $retry) = ($1, $2);
    # Interrupted pictures, UI fonts and screen imports can use a fresh URL for the same file.
    return if defined $retry && $path !~ m{\A/assets/(?:.*\.(?:webp|png)|ui/fonts/[\w-]+\.ttf|(?:map_|layouts-|face-table-)[\w-]+\.js)\z};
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
    unless (-f $file) {
        # An old tab can ask for many layouts from the previous build at once.
        if (!$update_notice && $path =~ m{\A/assets/map_[\w-]+\.js\z}) {
            $update_notice = 1;
            print "Updated Dusk Knight with an old tab open? If saving works, Save and Leave any active ride first.\n"
                . "If saving is blocked, return to the old tab and choose Export progress on the update notice or Export code on the save warning.\n"
                . "Check that you have the .txt file or full code before reloading. Backups do not include unfinished rides.\n"
                . "Close duplicate game tabs, then reload the old tab (Command-R) and choose Resume for a saved ride.\n";
        }
        return;
    }
    open my $in, '<:raw', $file or return;
    my @info = stat $in or return;
    my $size = $info[7];
    my $validator = '';
    if ($path =~ m{\A/assets/la[1-8]/}) {
        # Same open file, identity, length, modification and change times.
        my $tag = 'W/"' . Digest::SHA::sha256_hex(join ':', $launch, $path, @info[0,1,7,9,10]) . '"';
        $validator = "ETag: $tag\r\n";
        if ($request =~ /\r\nIf-None-Match: *\Q$tag\E\r\n/i) {
            return { pending => "HTTP/1.1 304 Not Modified\r\n$validator" . "Cache-Control: no-cache\r\nConnection: close\r\n\r\n" };
        }
    }
    my $head = "HTTP/1.1 200 OK\r\nX-Dusk-Knight-Copy: $copy\r\nContent-Type: $mime{$ext}\r\nContent-Length: $size\r\n$validator"
        . "Cross-Origin-Resource-Policy: same-origin\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n";
    return { pending => $head, file => $in };
}

# A browser may open speculative connections before it sends a request.
my $clients = IO::Select->new($server);
my $writers = IO::Select->new();
my (%headers, %replies);
while (1) {
    my ($readable, $writable) = IO::Select->select($clients, $writers, undef);
    next unless $readable;
    for my $client (@$readable) {
        if ($client == $server) {
            my $new = $server->accept;
            $clients->add($new) if $new;
            next;
        }
        if (sysread($client, my $chunk, 8192)) {
            $headers{$client} .= $chunk;
            next if length($headers{$client}) < 16384 && index($headers{$client}, "\r\n\r\n") < 0;
            $replies{$client} = response(delete $headers{$client}) ||
                { pending => "HTTP/1.1 404 Not Found\r\nConnection: close\r\nContent-Length: 0\r\n\r\n" };
            $clients->remove($client);
            $client->blocking(0);
            $writers->add($client);
            next;
        }
        delete $headers{$client};
        $clients->remove($client);
        close $client;
    }
    # A suspended tab must not block the next launch. Keep at most one
    # chunk per reader and resume short writes before reading more.
    for my $client (@$writable) {
        my $reply = $replies{$client};
        if (length($reply->{pending}) || ($reply->{file} && read($reply->{file}, $reply->{pending}, 65536))) {
            my $sent = syswrite($client, $reply->{pending});
            next if !defined($sent) && ($!{EAGAIN} || $!{EWOULDBLOCK} || $!{EINTR});
            if ($sent) {
                substr($reply->{pending}, 0, $sent, '');
                next if length($reply->{pending}) || $reply->{file};
            }
        }
        delete $replies{$client};
        $writers->remove($client);
        close $client;
    }
}
