{
  # Pinned so Zola only changes when we choose to bump it: Zola minor
  # releases can break templates (e.g. 0.23 moved to Tera 2).
  # This revision of nixos-unstable has zola 0.23.6.
  nixpkgs ? import (fetchTarball {
    url = "https://github.com/NixOS/nixpkgs/archive/77dda3b1aa3f12a07b2b7e0ea28f8e3679d4d671.tar.gz";
    sha256 = "0n8m0zyqw1l8w1hy0bll00q9rdwaqbcgwx29drn6gh1fn4pbjrb1";
  }) { },
}:

let
  inherit (nixpkgs) pkgs;
in
pkgs.mkShell {
  buildInputs = [
    pkgs.git
    pkgs.zola
  ];
}
