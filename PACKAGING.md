# Linux packages

"Tested" means that the package was built, installed and started. Nothing here has been published by this work.

| Package          | State                                                                             |
| ---------------- | --------------------------------------------------------------------------------- |
| .deb             | In releases. A new build was tested with the local AI on Ubuntu 24.04             |
| AppImage         | In releases. A new build was tested with the local AI on Fedora 44                |
| RPM, 64-bit PC   | Tested on Fedora 44, not in a release yet                                         |
| RPM, ARM         | Not built                                                                         |
| RPM on openSUSE  | Not tried. The needed libraries are named in a way that openSUSE also understands |
| Flatpak          | Not built                                                                         |
| Snap             | Not built                                                                         |
| AUR (Arch Linux) | Not built                                                                         |
| Nix              | Not built                                                                         |

## Before an RPM can be in a release

- Build it on an older system than Fedora 44, so that it also starts on older ones. A package built on Fedora 44 needs glibc 2.39 or newer. The test build on GitHub uses Ubuntu 22.04, which is older.
- Build the ARM version too. The app only offers RPM updates when a release has both files.
- Decide about a signing key. Without one, Fedora says that it skipped the signature check.
- Choose a licence. The package shows none.

## What the other types need

- **Flatpak:** a manifest with the GNOME runtime, which has WebKitGTK. Flathub builds from source without internet access, so all npm and Rust packages must be listed first. The sandbox would stop "Open Blender" and similar buttons, the project folder and the local AI program until each gets a permission. Flathub needs an account and a review.
- **Snap:** similar work on the sandbox. The store needs an account.
- **AUR:** a short PKGBUILD that can unpack the released .deb. It needs an Arch system to test on and an AUR account.
- **Nix:** a derivation with fixed checksums for npm and Rust packages, and a Nix system to test on. It can live in the project without an account.
