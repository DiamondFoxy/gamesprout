import { expect, it } from "vitest";
import { androidRelease, releaseMetadata } from "./android-release";

it("requires the versioned official APK URL and a SHA-256 digest", () => {
  const version = "0.9.6";
  const url =
    "https://github.com/DiamondFoxy/gamesprout-releases/releases/download/v0.9.6/app_0.9.6.apk";
  const feed = {
    version,
    notes: "Test release",
    downloads: { android: { url, sha256: "f".repeat(64) } },
  };
  expect(releaseMetadata(feed, "apk")).toEqual({
    version,
    notes: "Test release",
  });
  expect(releaseMetadata(feed, "deb")).toBeUndefined();
  expect(releaseMetadata({ ...feed, version: "0.9.7" }, "apk")).toBeUndefined();
});

it("links only to the signed universal APK name on the stable GitHub release", () => {
  const url =
    "https://github.com/DiamondFoxy/gamesprout-releases/releases/download/v0.9.0/app_0.9.0.apk";
  const base = { draft: false, prerelease: false, tag_name: "v0.9.0" };
  const asset = { name: "app_0.9.0.apk", browser_download_url: url };
  expect(androidRelease({ ...base, assets: [asset] })).toEqual({
    version: "0.9.0",
    url,
  });
  expect(
    androidRelease({ ...base, assets: [asset], prerelease: true }),
  ).toBeUndefined();
  expect(
    androidRelease({
      ...base,
      assets: [{ ...asset, name: "app_0.9.0-debug.apk" }],
    }),
  ).toBeUndefined();
  expect(
    androidRelease({
      ...base,
      assets: [
        { ...asset, browser_download_url: "https://example.com/app.apk" },
      ],
    }),
  ).toBeUndefined();
});

it("offers an RPM only when the release lists checked RPM files", () => {
  const version = "0.9.6";
  const base =
    "https://github.com/DiamondFoxy/gamesprout-releases/releases/download/v0.9.6/";
  const entry = (name: string) => ({
    url: base + name,
    sha256: "f".repeat(64),
  });
  const debian = {
    "debian-x86_64": entry("app_0.9.6_amd64.deb"),
    "debian-aarch64": entry("app_0.9.6_arm64.deb"),
  };
  const rpm = {
    "rpm-x86_64": entry("app_0.9.6_x86_64.rpm"),
    "rpm-aarch64": entry("app_0.9.6_aarch64.rpm"),
  };
  // Releases up to 0.9.12 have no RPM.
  expect(releaseMetadata({ version, downloads: debian }, "rpm")).toBe(
    undefined,
  );
  expect(releaseMetadata({ version, downloads: rpm }, "rpm")).toEqual({
    version,
    notes: "",
  });
  expect(releaseMetadata({ version, downloads: rpm }, "deb")).toBeUndefined();
});
