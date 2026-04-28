<template>
  <div class="q-pa-lg row justify-center">
    <div class="col" style="max-width: 400px">
      <q-form @submit="onLogin">
        <q-card>
          <q-card-section>
            <div class="text-h6">Login</div>
          </q-card-section>
          <q-card-section>
            <div class="q-gutter-md">
              <q-input
                filled
                type="email"
                v-model="email"
                label="Your email *"
                hint="Email to login"
                lazy-rules
                :rules="[
                  (val) => emailPattern.test(val) || 'Please type valid email',
                ]"
              />
              <q-input
                filled
                type="password"
                v-model="password"
                label="Password *"
                hint="Password to login"
                lazy-rules
                :rules="[
                  (val) => (val && val.length > 0) || 'Please type password',
                ]"
              />
            </div>
          </q-card-section>
          <q-card-actions align="right">
  <q-btn
    label="Login"
    color="primary"
    :loading="loading"
    @click="onLogin"
  />
</q-card-actions>
        </q-card>
      </q-form>
    </div>
  </div>
</template>

<script>
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

export default {
  name: "LoginIndex",
  data() {
    return {
      emailPattern:
        /^(?=[a-zA-Z0-9@._%+-]{6,254}$)[a-zA-Z0-9._%+-]{1,64}@(?:[a-zA-Z0-9-]{1,63}\.){1,8}[a-zA-Z]{2,63}$/,
      email: "",
      password: "",
      auth: getAuth(),
      loading: false,
    };
  },
  mounted() {
    if (this.auth.currentUser) {
      this.$router.push("/Administration");
    }
  },
  methods: {
    async onLogin() {
      if (!this.email || !this.password) {
        this.$q.notify({
          type: "negative",
          message: "Please enter both email and password.",
        });
        return;
      }

      this.loading = true;

      try {
        await signInWithEmailAndPassword(this.auth, this.email, this.password);

        // Čekaj da Firebase potvrdi auth state prije redirecta
        await new Promise((resolve) => {
          const unsub = this.auth.onAuthStateChanged((user) => {
            unsub();
            resolve(user);
          });
        });

        this.$router.push("/Administration");
      } catch (error) {
        console.error(error);
        this.$q.notify({ type: "negative", message: "Login failed." });
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>