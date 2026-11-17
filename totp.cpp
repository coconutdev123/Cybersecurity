#include <iostream>
#include <string>
#include <vector>
#include <ctime>
#include <chrono>
#include <cstring>
#include <iomanip>
#include <sstream>
#include <stdexcept>
#include <thread>
#include <CommonCrypto/CommonHMAC.h>
using namespace std;

// Base32 decoding
vector<uint8_t> base32_decode(const string& encoded) {
    static const char* alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    vector<uint8_t> result;
    int buffer = 0;
    int bits_left = 0;

    for (char c : encoded) {
        if (c == '=' || c == ' ') continue;
        c = toupper(static_cast<unsigned char>(c));
        const char* p = strchr(alphabet, c);
        if (!p) continue;

        buffer = (buffer << 5) | (p - alphabet);
        bits_left += 5;

        if (bits_left >= 8) {
            result.push_back((buffer >> (bits_left - 8)) & 0xFF);
            bits_left -= 8;
        }
    }
    return result;
}

string generate_totp(const string& secret_b32, int digits, int timestep, time_t current_time) {
    auto key = base32_decode(secret_b32);
    if (key.empty()) {
        throw runtime_error("Invalid Base32 secret");
    }

    uint64_t counter = current_time / timestep;

    uint8_t counter_bytes[8];
    for (int i = 7; i >= 0; --i) {
        counter_bytes[i] = counter & 0xFF;
        counter >>= 8;
    }

    // HMAC-SHA1 with CommonCrypto
    uint8_t hmac[CC_SHA1_DIGEST_LENGTH];
    CCHmac(kCCHmacAlgSHA1, key.data(), key.size(), counter_bytes, 8, hmac);

    int offset = hmac[19] & 0x0F;
    uint32_t code = ((hmac[offset] & 0x7F) << 24) |
                    ((hmac[offset + 1] & 0xFF) << 16) |
                    ((hmac[offset + 2] & 0xFF) << 8) |
                    (hmac[offset + 3] & 0xFF);

    uint32_t mod = 1;
    for (int i = 0; i < digits; ++i) mod *= 10;
    code %= mod;

    ostringstream oss;
    oss << setw(digits) << setfill('0') << code;
    return oss.str();
}

int main(int argc, char* argv[]) {
    if (argc < 2) {
        cerr << "Usage: " << argv[0] << " <base32-secret> [digits] [timestep]\n";
        return 1;
    }

    try {
        string secret = argv[1];
        int digits   = (argc > 2) ? stoi(argv[2]) : 6;
        int timestep = (argc > 3) ? stoi(argv[3]) : 30;

        if (timestep <= 0) {
            throw invalid_argument("Timestep must be greater than zero");
        }

        while (true) {
            time_t now = time(nullptr);
            string code = generate_totp(secret, digits, timestep, now);
            int remaining = timestep - (now % timestep);

            cout << code << "  (" << remaining << "s remaining)\n" << flush;
            this_thread::sleep_until(chrono::system_clock::from_time_t(now + 1));
        }
    } catch (const std::exception& e) {
        std::cerr << "Error: " << e.what() << "\n";
        return 1;
    }

    return 0;
}