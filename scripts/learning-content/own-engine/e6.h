#include <cmath>
#include <cstdint>
#include <cstring>
#include <mmsystem.h>
#pragma comment(lib, "winmm.lib")

std::vector<uint8_t> sound;

// Makes a short tone and plays it. The game does not wait for it.
void PlayTone(float pitch, float seconds) {
    PlaySoundW(nullptr, nullptr, 0);
    const uint32_t rate = 44100;
    uint32_t count = uint32_t(rate * seconds);
    uint32_t bytes = count * 2;
    WAVEFORMATEX format = { WAVE_FORMAT_PCM, 1, rate, rate * 2, 2, 16, 0 };
    uint32_t formatSize = 16, total = 36 + bytes;

    sound.assign(44 + bytes, 0);
    uint8_t* to = sound.data();
    memcpy(to, "RIFF", 4);       memcpy(to + 4, &total, 4);
    memcpy(to + 8, "WAVEfmt ", 8); memcpy(to + 16, &formatSize, 4);
    memcpy(to + 20, &format, 16);
    memcpy(to + 36, "data", 4);  memcpy(to + 40, &bytes, 4);

    for (uint32_t i = 0; i < count; i++) {
        float fade = 1 - float(i) / count;
        float wave = std::sin(6.2832f * pitch * i / rate);
        int16_t value = int16_t(wave * fade * 8000);
        memcpy(to + 44 + i * 2, &value, 2);
    }
    PlaySoundW(LPCWSTR(sound.data()), nullptr, SND_MEMORY | SND_ASYNC);
}
