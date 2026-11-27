
## Authenticator
# Compile methods
g++ -o TOTP TOTP.cpp -std=c++17
./TOTP JBSWY3DPEHPK3PXP (test secret)

The program prints the current OTP and seconds remaining once per second, then
continues with the next OTP when the time step expires.
